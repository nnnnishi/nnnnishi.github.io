// =====================================================================
// teaser-scenes.js — Bertsimas & Kallus, The Power and Limits of Predictive
// Approaches to Observational Data-Driven Optimization: The Case of Pricing
// (INFORMS J. Optimization 2023; arXiv:1605.02347).
// Player: shared ../../../assets/teaser-engine.js.
// Scene 1: Example 1 (two models, two optimal prices) as a schematic.
// Scene 2: confounding error, schematic. Scene 3: exact curves of the
// bounds in Theorems 2–4. Scene 4: exact curves of Example 3 (Sec. 6).
// Scene 5: rejection pattern in Table 4 (16 auto-loan segments, p < 0.05).
// Colours: orange = predictive approach / confounding; blue = true objective,
//          bounds and the prescriptive (propensity-score) approach.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '同じ観察データにぴったり合う二つの需要モデルが、<span class="A">20 ドルと 28 ドルという別々の最適価格</span>を示す。最適な価格はデータから識別できない。', en: '' },
    { ja: '<span class="A">回帰した需要 E[Y | Z = z] は、価格を変えたときの需要とは交絡の誤差の分だけずれる</span>。', en: '' },
    { ja: 'それでも需要が線形で減少するなら、<span class="B">予測の価格の利益は最適の何割以上か</span>を交絡の大きさや平均需要で下から抑えられる。', en: '' },
    { ja: '合成データの例では、最適な価格 2.5 の利益 31.25 に対し、<span class="A">回帰で選んだ価格 4.33 の本当の利益は 0</span>。', en: '' },
    { ja: '自動車ローンの 16 区分の検定で、予測の価格は <span class="A">13 区分（カーネル）・9 区分（ロジスティック）</span>で有意に劣り、<span class="B">交絡を補正した方法は 2 区分</span>だけだった。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 610;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function curve(f, x0, x1, X, Y, n) {
    var d = '';
    for (var i = 0; i <= n; i++) {
      var x = x0 + (x1 - x0) * i / n, y = f(x);
      d += (i ? ' L' : 'M') + X(x).toFixed(1) + ',' + Y(y).toFixed(1);
    }
    return d;
  }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: Alice and Bob =====
    var g1 = S.g[0];
    T(g1, 80, 120, '観察データ（価格と需要の頻度）', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    var rows = [['20 ドル', '需要 1 が多い'], ['28 ドル', '需要 0 が多い']];
    rows.forEach(function (r, i) {
      el('rect', { x: 80, y: 140 + i * 50, width: 380, height: 40, rx: 6, fill: '#F8FAFC', stroke: C.hair }, g1);
      T(g1, 100, 166 + i * 50, r[0], { 'font-size': 15, 'font-weight': 650, fill: C.ink });
      T(g1, 220, 166 + i * 50, r[1], { 'font-size': 15, fill: C.muted });
    });
    S.s1A = at(2.0, el('g', {}, g1));
    el('rect', { x: 80, y: 270, width: 180, height: 130, rx: 10, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 2 }, S.s1A);
    T(S.s1A, 170, 300, 'モデル A', { 'font-size': 16, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(S.s1A, 170, 330, 'データと完全に一致', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s1A, 170, 378, '最適 20 ドル', { 'font-size': 22, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    S.s1B = at(4.0, el('g', {}, g1));
    el('rect', { x: 280, y: 270, width: 180, height: 130, rx: 10, fill: '#FFFFFF', stroke: C.a, 'stroke-width': 2 }, S.s1B);
    T(S.s1B, 370, 300, 'モデル B', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(S.s1B, 370, 330, 'データと完全に一致', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });
    T(S.s1B, 370, 378, '最適 28 ドル', { 'font-size': 22, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, '例 1：大学生協のパーカー', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p1, PX, 190, '仕入れ値 19 ドル、価格は 20 か 28', { 'font-size': 15, fill: C.ink });
    var p1b = at(5.5, el('g', {}, g1));
    T(p1b, PX, 250, 'Gauss–Markov の仮定のもとでも', { 'font-size': 15, fill: C.ink });
    T(p1b, PX, 278, '最適な価格は識別できない', { 'font-size': 17, 'font-weight': 700, fill: C.a });
    T(p1b, PX, 306, '（Theorem 1）', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図（例 1 を簡略化）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: confounding error =====
    var g2 = S.g[1];
    var ox = 80, oy = 420;
    el('line', { x1: ox, y1: oy, x2: 540, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox, y1: oy, x2: ox, y2: 110, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, 540, oy + 30, '価格 ' + m('z'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, ox + 8, 118, '需要', { 'font-size': 15, fill: C.muted });
    el('line', { x1: 95, y1: 160, x2: 520, y2: 400, stroke: C.b, 'stroke-width': 3 }, g2);
    T(g2, 420, 380, '本当の需要 ' + m('y') + '(' + m('z') + ')', { 'font-size': 15, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    S.s2Pred = el('line', { x1: 95, y1: 160, x2: 520, y2: 400, stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 5' }, g2);
    S.s2Lab = at(10.5, el('g', {}, g2));
    T(S.s2Lab, 300, 160, '回帰 E[' + m('Y') + ' | ' + m('Z') + ' = ' + m('z') + ']', { 'font-size': 15, 'font-weight': 700, fill: C.a });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '交絡の誤差', { 'font-size': 18, 'font-weight': 700, fill: C.a });
    T(p2, PX, 192, m('E') + '(' + m('z') + ') = E[' + m('ε') + ' | ' + m('Z') + ' = ' + m('z') + ']', { 'font-size': 17, fill: C.ink });
    T(p2, PX, 240, '・価格が無作為なら 0', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 268, '・需要の見込みで価格を決めると ≠ 0', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 316, '回帰の残差からは見えない', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: bounds (exact formulas) =====
    var g3 = S.g[2];
    var bx0 = 90, by0 = 420, bw = 420, bh = 280;
    function BX(v) { return bx0 + v * bw; }
    function BY(v) { return by0 - Math.max(0, v) * bh; }
    el('line', { x1: bx0, y1: by0, x2: bx0 + bw + 10, y2: by0, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    el('line', { x1: bx0, y1: by0, x2: bx0, y2: by0 - bh - 10, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, bx0 - 8, by0 - bh + 5, '1', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, bx0 - 8, by0 + 5, '0', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g3, bx0 + bw, by0 + 26, '1', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, bx0 + bw / 2, by0 + 30, '交絡の大きさ ' + m('γ') + '（Thm 3 は E[' + m('Y') + ']/' + m('y') + '₀）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    T(g3, bx0 + 6, by0 - bh - 16, '保証される ' + m('R') + '(' + m('z̃') + ') / ' + m('R') + '(' + m('z') + '*)', { 'font-size': 14, fill: C.muted });
    var f2 = function (g) { return 1 - 4 * g - 4 * Math.pow(g, 1.5) - g * g; };
    var f3 = function (g) { return 1 - g * g; };
    var f4 = function (g) { return 1 - 4 * g + 4 * Math.pow(g, 1.5) - g * g; };
    S.s3 = [
      { p: el('path', { d: curve(f2, 0, 0.1716, BX, BY, 60), fill: 'none', stroke: C.a, 'stroke-width': 3 }, g3), t0: 16.8 },
      { p: el('path', { d: curve(f4, 0, 1, BX, BY, 120), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g3), t0: 18.4 },
      { p: el('path', { d: curve(f3, 0, 1, BX, BY, 120), fill: 'none', stroke: C.b, 'stroke-width': 3, 'stroke-dasharray': '8 5' }, g3), t0: 20.0 }
    ];
    S.s3.forEach(function (c) { var L = c.p.getTotalLength ? c.p.getTotalLength() : 1000; c.L = L; c.p.setAttribute('stroke-dasharray', c.p.getAttribute('stroke-dasharray') || (L + ' ' + L)); });
    var p3 = at(16.5, el('g', {}, g3));
    T(p3, PX, 150, '予測の価格の利益の下界', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p3, PX, 196, 'Thm 2：1 − 4' + m('γ') + ' − 4' + m('γ') + '<tspan baseline-shift="super" font-size="11">3/2</tspan> − ' + m('γ') + '²', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p3, PX, 220, '　（' + m('γ') + ' ＜ 0.17 で正）', { 'font-size': 14, fill: C.muted });
    T(p3, PX, 258, 'Thm 4：1 − 4' + m('γ') + ' + 4' + m('γ') + '<tspan baseline-shift="super" font-size="11">3/2</tspan> − ' + m('γ') + '²', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p3, PX, 282, '　（' + m('E') + '(' + m('z') + ') が非増加）', { 'font-size': 14, fill: C.muted });
    T(p3, PX, 320, 'Thm 3：1 − (E[' + m('Y') + '] / ' + m('y') + '₀)²（破線）', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p3, PX, 344, '　（' + m('ε') + ' と価格が負の相関の正規）', { 'font-size': 14, fill: C.muted });
    T(p3, PX, 392, '需要は線形で減少と仮定', { 'font-size': 14.5, fill: C.muted });

    // ===== Scene 4: Example 3 (exact) =====
    var g4 = S.g[3];
    var ex0 = 90, ey0 = 420, ew = 440, eh = 280;
    function EX(z) { return ex0 + z / 5 * ew; }
    function EY(r) { return ey0 - r / 70 * eh; }
    el('line', { x1: ex0, y1: ey0, x2: ex0 + ew + 10, y2: ey0, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: ex0, y1: ey0, x2: ex0, y2: ey0 - eh - 10, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    [0, 1, 2, 3, 4, 5].forEach(function (z) { T(g4, EX(z), ey0 + 22, String(z), { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' }); });
    T(g4, ex0 + ew, ey0 + 44, '価格 ' + m('z'), { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, ex0 + 6, ey0 - eh - 16, '利益', { 'font-size': 14, fill: C.muted });
    var Rt = function (z) { return Math.max(0, z * (18.75 - z * z)); };
    var Rp = function (z) { return z * (22.108 - 0.393 * z * z); };
    S.s4True = el('path', { d: curve(Rt, 0, 4.33, EX, EY, 80), fill: 'none', stroke: C.b, 'stroke-width': 3 }, g4);
    S.s4Pred = el('path', { d: curve(Rp, 0, 5, EX, EY, 80), fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 5' }, g4);
    S.s4M = at(26.5, el('g', {}, g4));
    el('line', { x1: EX(2.5), y1: EY(31.25), x2: EX(2.5), y2: ey0, stroke: C.b, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }, S.s4M);
    el('circle', { cx: EX(2.5), cy: EY(31.25), r: 6, fill: C.b }, S.s4M);
    T(S.s4M, EX(2.5) - 10, EY(31.25) - 12, 'z* = 2.5、利益 31.25', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    el('line', { x1: EX(4.33), y1: EY(Rp(4.33)), x2: EX(4.33), y2: ey0, stroke: C.a, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }, S.s4M);
    el('circle', { cx: EX(4.33), cy: EY(Rp(4.33)), r: 6, fill: C.a }, S.s4M);
    el('circle', { cx: EX(4.33), cy: ey0, r: 6, fill: C.a }, S.s4M);
    T(S.s4M, EX(4.33) + 4, EY(Rp(4.33)) - 14, 'z̃ = 4.33', { 'font-size': 14, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    T(S.s4M, EX(4.33) + 4, ey0 - 12, '本当の利益 0', { 'font-size': 13.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, '合成データの例 3（6 節）', { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p4, PX, 196, '本当の利益 ' + m('z') + '(18.75 − ' + m('z') + '²)', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p4, PX, 226, '回帰の利益 ' + m('z') + '(22.108 − 0.393' + m('z') + '²)', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p4, PX, 280, '過去の価格が需要の要因 ' + m('X'), { 'font-size': 14.5, fill: C.muted });
    T(p4, PX, 304, 'に連動している（' + m('Z') + ' = 3' + m('X') + ' + ' + m('W') + '）', { 'font-size': 14.5, fill: C.muted });

    // ===== Scene 5: Table 4 rejection grid =====
    var g5 = S.g[4];
    // order: term cl.1..4 x (F1H1, F1H2, F2H1, F2H2); 1 = rejected at p < 0.05
    var rej = [
      ['予測・カーネル', C.a, [1,1,0,1, 1,1,1,1, 0,1,1,1, 1,1,0,1]],
      ['予測・ロジスティック', C.a, [1,1,0,1, 1,1,1,0, 0,0,1,1, 1,0,0,0]],
      ['交絡を補正（傾向スコア）', C.b, [0,0,0,1, 0,0,0,0, 0,0,0,0, 1,0,0,0]]
    ];
    S.s5 = [];
    rej.forEach(function (r, i) {
      var y = 150 + i * 95;
      T(g5, 60, y - 12, r[0], { 'font-size': 15, 'font-weight': 700, fill: r[1] });
      var n = 0;
      r[2].forEach(function (v, k) {
        n += v;
        var x = 60 + k * 31 + Math.floor(k / 4) * 10;
        var c = el('rect', { x: x, y: y, width: 26, height: 34, rx: 4, fill: '#F8FAFC', stroke: C.hair, 'stroke-width': 1.2 }, g5);
        S.s5.push({ c: c, v: v, col: r[1], t0: 33.0 + i * 1.2 + k * 0.05 });
      });
      var cnt = at(33.6 + i * 1.2, el('g', {}, g5));
      T(cnt, 60 + 16 * 31 + 40, y + 25, n + ' / 16', { 'font-size': 20, 'font-weight': 700, fill: r[1] });
    });
    T(g5, 60, 440, '塗りつぶし = p ＜ 0.05 で「最適から劣る」と棄却（Table 4）', { 'font-size': 14, fill: C.muted });
    var p5 = at(36.0, el('g', {}, g5));
    T(p5, 700, 150, 'オンライン自動車ローン', { 'font-size': 16, 'font-weight': 700, fill: C.ink });
    T(p5, 700, 176, '16 区分の一律金利', { 'font-size': 14.5, fill: C.muted });
    T(p5, 700, 232, '失った利益の', { 'font-size': 15, fill: C.ink });
    T(p5, 700, 268, '70% / 36%', { 'font-size': 28, 'font-weight': 700, fill: C.b });
    T(p5, 700, 296, 'を補正した方法が回収', { 'font-size': 15, fill: C.ink });
    T(p5, 700, 320, '（カーネル / ロジスティック比）', { 'font-size': 13.5, fill: C.muted });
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

    // Scene 2: regression line rotates away from the true line
    var k2 = seg(t, 9.5, 11.5);
    S.s2Pred.setAttribute('y1', (160 - 40 * k2).toFixed(1));
    S.s2Pred.setAttribute('y2', (400 - 150 * k2).toFixed(1));

    // Scene 3: draw bound curves
    S.s3.forEach(function (c, k) {
      var f = seg(t, c.t0, c.t0 + 1.6);
      if (k === 2) { c.p.setAttribute('opacity', f.toFixed(3)); return; }
      c.p.setAttribute('stroke-dashoffset', (c.L * (1 - f)).toFixed(1));
    });

    // Scene 4: curves fade in
    S.s4True.setAttribute('opacity', seg(t, 24.6, 25.4).toFixed(3));
    S.s4Pred.setAttribute('opacity', seg(t, 25.6, 26.4).toFixed(3));

    // Scene 5: fill rejected cells
    S.s5.forEach(function (c) {
      var on = c.v && t >= c.t0;
      c.c.setAttribute('fill', on ? c.col : '#F8FAFC');
      c.c.setAttribute('stroke', on ? c.col : C.hair);
    });
  }

  Teaser.start({
    root: document.getElementById('teaser'),
    bounds: BOUNDS,
    captions: CAPTIONS,
    build: build,
    render: render,
    still: 38.5
  });
})();
