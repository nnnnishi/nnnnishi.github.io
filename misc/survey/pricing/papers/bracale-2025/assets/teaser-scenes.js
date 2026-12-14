// =====================================================================
// teaser-scenes.js — Bracale, Banerjee, Shi & Sun, Revenue Maximization Under
// Sequential Price Competition Via The Estimation Of s-Concave Demand Functions
// (ICLR 2026, arXiv:2503.16737).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 shows the orders of Theorem 5.4 /
// Remark 5.6 and the slope ranges from the legend of Figure 6. Scene 5 is the title card.
// Colours: orange = linear / fixed-parametric demand, exploration cost;
//          blue   = monotone s-concave single-index demand, convergence to the NE.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '売り手は同時に価格を出し、価格は公開、需要は非公開。需要は競合の価格にも<span class="B">非線形に</span>依存する。', en: '' },
    { ja: '均衡の存在に要る「仮想評価値が増加」は、<span class="B">リンク関数の s-凹性</span>と同値である。', en: '' },
    { ja: '探索の期間に形状制約つきの最小二乗で需要を推定し、あとは最適反応を繰り返すと価格は<span class="B">ナッシュ均衡</span>に縮む。', en: '' },
    { ja: 'regret は <span class="B">O(T<sup>5/7</sup>)</span>、均衡との距離は <span class="B">O(T<sup>−1/7</sup>)</span>。実験の傾きは上界より速かった。', en: '' },
    { ja: '線形や固定した族に限らない競争のもとでの需要の学習を、<span class="B">s-凹性</span>という1つの形状制約で扱う。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 620;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }
  function sub(b, s) { return m(b) + '<tspan baseline-shift="sub" font-size="11">' + s + '</tspan>'; }
  function sup(s, sz) { return '<tspan baseline-shift="super" font-size="' + (sz || 16) + '">' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== Scene 1: sellers, public prices, private demand =====
    var g1 = S.g[0];
    var shops = [{ x: 90, y: 150 }, { x: 90, y: 270 }, { x: 90, y: 390 }];
    S.s1Tags = [];
    shops.forEach(function (s, i) {
      el('rect', { x: s.x, y: s.y, width: 150, height: 70, rx: 10, fill: C.panel, stroke: C.muted, 'stroke-width': 1.3 }, g1);
      T(g1, s.x + 75, s.y + 30, '売り手 ' + (i + 1), { 'font-size': 15, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      T(g1, s.x + 75, s.y + 54, '需要 ' + sub('y', String(i + 1)) + ' は本人だけ', { 'font-size': 12.5, fill: C.muted, 'text-anchor': 'middle' });
      var tag = el('g', { opacity: 0 }, g1);
      el('rect', { x: 300, y: s.y + 18, width: 120, height: 34, rx: 17, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.4 }, tag);
      var tx = el('text', { x: 360, y: s.y + 41, 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' }, tag);
      S.s1Tags.push({ g: tag, tx: tx, i: i });
      el('line', { x1: 240, y1: s.y + 35, x2: 298, y2: s.y + 35, stroke: C.muted, 'stroke-width': 1.4 }, g1);
    });
    var board = at(3.0, el('g', {}, g1));
    el('rect', { x: 440, y: 230, width: 130, height: 90, rx: 10, fill: '#FFFFFF', stroke: C.b, 'stroke-width': 1.6, 'stroke-dasharray': '5 3' }, board);
    T(board, 505, 268, '価格は公開', { 'font-size': 14, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    T(board, 505, 292, m('p') + sup('(t)', 11) + ' を全員が見る', { 'font-size': 12.5, fill: C.ink, 'text-anchor': 'middle' });
    var p1 = at(4.2, el('g', {}, g1));
    T(p1, PX + 10, 160, '単一指標の需要モデル', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p1, PX + 10, 204, sub('y', 'i') + ' = ' + sub('ψ', 'i') + '(−' + sub('β', 'i') + sub('p', 'i') + ' + ⟨' + sub('γ', 'i') + ', ' + sub('p', '−i') + '⟩) + ε', { 'font-size': 16, fill: C.ink });
    T(p1, PX + 10, 250, '・係数 ' + sub('θ', 'i') + ' もリンク関数 ' + sub('ψ', 'i') + ' も未知', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX + 10, 278, '・' + sub('ψ', 'i') + ' は増加関数', { 'font-size': 14.5, fill: C.ink });
    T(p1, PX + 10, 326, '従来：線形の需要や', { 'font-size': 14.5, fill: C.a });
    T(p1, PX + 10, 350, '固定したパラメトリックな族', { 'font-size': 14.5, fill: C.a });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 2: s-concavity family =====
    var g2 = S.g[1];
    var ox2 = 80, oy2 = 430, w2 = 440, h2 = 270;
    el('line', { x1: ox2, y1: oy2, x2: ox2 + w2, y2: oy2, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox2, y1: oy2, x2: ox2, y2: oy2 - h2 - 10, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox2 + w2, oy2 + 28, '指標 ' + m('u'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g2, ox2 + 8, oy2 - h2 - 16, 'リンク関数 ' + m('ψ') + '(' + m('u') + ')', { 'font-size': 15, fill: C.muted });
    var fam = [
      { lab: 's = 1（凹）', f: function (u) { return 0.15 + 0.8 * (1 - Math.pow(1 - u, 2)); }, c: C.b },
      { lab: 's = 0（対数凹）', f: function (u) { var z = (u - 0.45) * 5; return 0.05 + 0.9 * 0.5 * (1 + Math.tanh(z / 1.6)); }, c: C.b },
      { lab: 's < 0', f: function (u) { return 0.08 + 0.8 * Math.pow(u, 2.2); }, c: C.muted }
    ];
    S.s2Paths = fam.map(function (f, i) {
      var d = '';
      for (var k = 0; k <= 50; k++) { var u = k / 50; d += (k ? 'L' : 'M') + (ox2 + u * w2).toFixed(1) + ',' + (oy2 - f.f(u) * h2).toFixed(1) + ' '; }
      var pth = el('path', { d: d, fill: 'none', stroke: f.c, 'stroke-width': i === 1 ? 3 : 2, 'stroke-dasharray': '1200', 'stroke-dashoffset': 1200, opacity: i === 2 ? 0.7 : 1 }, g2);
      var lb = at(9.0 + i * 0.8, el('g', {}, g2));
      T(lb, ox2 + w2 + 8, [166, 192, 218][i], f.lab, { 'font-size': 13, fill: f.c });
      return pth;
    });
    var p2 = at(11.5, el('g', {}, g2));
    T(p2, PX + 40, 160, '仮想評価値', { 'font-size': 17, 'font-weight': 700, fill: C.ink });
    T(p2, PX + 40, 198, sub('φ', 'i') + '(' + m('u') + ') = ' + m('u') + ' + ' + sub('ψ', 'i') + ' / ' + sub('ψ', 'i') + '′', { 'font-size': 16, fill: C.ink });
    T(p2, PX + 40, 250, sub('φ', 'i') + '′ ≥ ' + sub('c', 'i'), { 'font-size': 18, 'font-weight': 700, fill: C.ink });
    T(p2, PX + 40, 284, '⇔', { 'font-size': 22, 'font-weight': 700, fill: C.b });
    T(p2, PX + 40, 318, sub('ψ', 'i') + ' は (' + sub('c', 'i') + ' − 1)-凹', { 'font-size': 18, 'font-weight': 700, fill: C.b });
    T(p2, PX + 40, 352, '（Proposition 3.5）', { 'font-size': 14, fill: C.muted });
    T(p2, PX + 40, 396, '均衡の条件を、そのまま', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX + 40, 420, '推定の形状制約に使う', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(g2, 940, 520, '模式図（曲線は例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 3: explore then best-response; price paths converge =====
    var g3 = S.g[2];
    var ox3 = 70, oy3 = 440, w3 = 520, tau = 0.34;
    el('line', { x1: ox3, y1: oy3, x2: ox3 + w3, y2: oy3, stroke: C.ink, 'stroke-width': 1.5 }, g3);
    T(g3, ox3 + w3, oy3 + 28, '期 ' + m('t'), { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    el('rect', { x: ox3, y: 130, width: w3 * tau, height: 34, rx: 6, fill: '#FCEBDF', stroke: C.a, 'stroke-width': 1.3 }, g3);
    T(g3, ox3 + w3 * tau / 2, 152, '探索 τ ∝ T' + sup('5/7', 11), { 'font-size': 13.5, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    el('rect', { x: ox3 + w3 * tau + 4, y: 130, width: w3 * (1 - tau) - 4, height: 34, rx: 6, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.3 }, g3);
    T(g3, ox3 + w3 * (1 + tau) / 2, 152, '最適反応 p⁽ᵗ⁾ = Γ̂(p⁽ᵗ⁻¹⁾)', { 'font-size': 13.5, 'font-weight': 700, fill: C.b, 'text-anchor': 'middle' });
    var neY = 300;
    el('line', { x1: ox3, y1: neY, x2: ox3 + w3, y2: neY, stroke: C.b, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }, g3);
    T(g3, ox3 + w3 - 4, neY - 8, 'ナッシュ均衡', { 'font-size': 13, fill: C.b, 'text-anchor': 'end' });
    var rng = H.rng(11);
    var paths = [[], []], N3 = 60;
    var dev = [110, -95];
    for (var k = 0; k <= N3; k++) {
      var x = ox3 + w3 * k / N3;
      for (var s = 0; s < 2; s++) {
        var y;
        if (k / N3 < tau) y = 220 + rng() * 170;
        else { var j = Math.round((k / N3 - tau) * N3); y = neY + dev[s] * Math.pow(-0.55, j) + (s ? 3 : -3) * Math.exp(-j / 6); }
        paths[s].push([x, y]);
      }
    }
    S.s3Paths = paths.map(function (pp, s) {
      var d = pp.map(function (q, i) { return (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ');
      return el('path', { d: d, fill: 'none', stroke: s ? C.ink : C.b, 'stroke-width': 2.2, 'stroke-dasharray': '2400', 'stroke-dashoffset': 2400 }, g3);
    });
    var p3 = at(18.5, el('g', {}, g3));
    T(p3, PX + 30, 200, '探索の前半：' + m('θ') + ' を線形回帰', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX + 30, 228, '後半：' + m('ψ') + ' を s-凹の最小二乗', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX + 30, 252, '（調整パラメータなし）', { 'font-size': 13.5, fill: C.muted });
    T(p3, PX + 30, 302, '最適反応の写像が縮小写像なら', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX + 30, 328, '均衡からのずれは幾何級数的に縮む', { 'font-size': 14.5, 'font-weight': 700, fill: C.b });
    T(g3, 940, 520, '模式図（2人の売り手の例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 4: rates and experimental slopes =====
    var g4 = S.g[3];
    var bx4 = [
      { x: 70, t: '各売り手の regret', v: 'O(N' + sup('3/2', 14) + 'T' + sup('5/7', 14) + ')', c: C.b },
      { x: 70, t: '均衡との距離', v: 'O(N' + sup('3/4', 14) + 'T' + sup('−1/7', 14) + ')', c: C.b }
    ];
    bx4.forEach(function (b, i) {
      var g = at(24.6 + i * 0.8, el('g', {}, g4));
      el('rect', { x: b.x, y: 120 + i * 130, width: 400, height: 106, rx: 12, fill: C.bsoft, stroke: b.c, 'stroke-width': 1.6 }, g);
      T(g, b.x + 20, 152 + i * 130, b.t, { 'font-size': 15, 'font-weight': 700, fill: b.c });
      T(g, b.x + 20, 198 + i * 130, b.v, { 'font-size': 30, 'font-weight': 700, fill: b.c });
    });
    var n4 = at(26.4, el('g', {}, g4));
    T(n4, 70, 400, '探索 τ ∝ T' + sup('ξ', 11) + ' の ξ = 5/7 で指数がそろう（Thm 5.4、Remark 5.6）', { 'font-size': 14, fill: C.ink });
    T(n4, 70, 426, 'N = 1 では Fan et al. (2024) の上界と一致', { 'font-size': 14, fill: C.muted });
    T(g4, PX - 10, 140, '実験の両対数の傾き（9 設定）', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    // slope ranges on two number lines
    function line4(y, lo, hi, a, b, th, lab, thLab) {
      var x0 = PX - 10, x1 = 920;
      function X(v) { return x0 + (v - a) / (b - a) * (x1 - x0); }
      el('line', { x1: x0, y1: y, x2: x1, y2: y, stroke: C.ink, 'stroke-width': 1.3 }, g4);
      T(g4, x0, y - 40, lab, { 'font-size': 14, fill: C.ink });
      var band = el('rect', { x: X(lo), y: y - 14, width: 0, height: 28, rx: 5, fill: C.b, opacity: 0.85 }, g4);
      el('line', { x1: X(th), y1: y - 24, x2: X(th), y2: y + 24, stroke: C.a, 'stroke-width': 2.5 }, g4);
      T(g4, X(th), y + 44, thLab, { 'font-size': 13, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
      T(g4, x0, y + 44, String(a), { 'font-size': 12, fill: C.muted });
      T(g4, x1, y + 44, String(b), { 'font-size': 12, fill: C.muted, 'text-anchor': 'end' });
      return { band: band, w: X(hi) - X(lo) };
    }
    S.s4L1 = line4(220, 0.54, 0.71, 0.4, 0.8, 5 / 7, 'regret：0.54〜0.71', '上界 5/7');
    S.s4L2 = line4(350, -0.44, -0.16, -0.5, 0, -1 / 7, '均衡との距離：−0.44〜−0.16', '上界 −1/7');
    T(g4, 940, 520, '出典：Theorem 5.4、Figure 6 の凡例', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== Scene 5: title card =====
    var g5 = S.g[4];
    var card5 = at(32.4, el('g', {}, g5));
    var bx = [
      { x: 76, t: '需要モデル', v: '単調・s-凹', s: '単一指標（半パラメトリック）', col: C.b, bg: C.bsoft },
      { x: 356, t: 'regret', v: 'O(T' + sup('5/7', 15) + ')', s: 'Theorem 5.4・Remark 5.6', col: C.b, bg: C.bsoft },
      { x: 636, t: '均衡への収束', v: 'O(T' + sup('−1/7', 15) + ')', s: '縮小写像のもとで一意の NE', col: C.b, bg: C.bsoft }
    ];
    bx.forEach(function (b) {
      el('rect', { x: b.x, y: 112, width: 252, height: 118, rx: 12, fill: b.bg, stroke: b.col, 'stroke-width': 1.8 }, card5);
      T(card5, b.x + 126, 144, b.t, { 'font-size': 14.5, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 182, b.v, { 'font-size': 24, 'font-weight': 700, fill: b.col, 'text-anchor': 'middle' });
      T(card5, b.x + 126, 212, b.s, { 'font-size': 13, fill: C.muted, 'text-anchor': 'middle' });
    });
    el('line', { x1: 76, y1: 266, x2: 888, y2: 266, stroke: C.hair, 'stroke-width': 1.5 }, card5);
    T(card5, 76, 304, 'ICLR 2026 · arXiv:2503.16737', { 'font-size': 15, 'font-weight': 700, fill: C.b });
    T(card5, 76, 342, 'Revenue Maximization Under Sequential Price Competition', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 374, 'Via The Estimation Of s-Concave Demand Functions', { 'font-size': 24, 'font-weight': 700, fill: C.ink });
    T(card5, 76, 416, 'Daniele Bracale · Moulinath Banerjee · Cong Shi · Yuekai Sun', { 'font-size': 14.5, fill: C.muted });
    T(card5, 76, 452, 'https://arxiv.org/abs/2503.16737', { 'font-size': 14.5, 'font-weight': 600, fill: C.b });

    return S;
  }

  var PRICES = [[1.92, 1.41, 2.36], [1.55, 1.73, 1.62], [1.68, 1.60, 1.71], [1.64, 1.62, 1.66]];

  function render(S, t) {
    for (var i = 0; i < 5; i++) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      var op = seg(t, a, a + 0.45) * (1 - seg(t, b - 0.35, b));
      S.g[i].setAttribute('opacity', op.toFixed(3));
      S.g[i].setAttribute('visibility', op > 0.005 ? 'visible' : 'hidden');
    }
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.5).toFixed(3)); });

    // Scene 1: price tags tick through rounds
    var round = Math.min(3, Math.floor(seg(t, 1.0, 7.0) * 4));
    S.s1Tags.forEach(function (tg) {
      tg.g.setAttribute('opacity', seg(t, 1.0 + tg.i * 0.3, 1.5 + tg.i * 0.3).toFixed(3));
      tg.tx.textContent = '価格 ' + PRICES[round][tg.i].toFixed(2);
    });

    // Scene 2
    S.s2Paths.forEach(function (p, k) { p.setAttribute('stroke-dashoffset', (1200 * (1 - seg(t, 8.6 + k * 0.8, 10.0 + k * 0.8))).toFixed(1)); });

    // Scene 3
    S.s3Paths.forEach(function (p) { p.setAttribute('stroke-dashoffset', (2400 * (1 - seg(t, 16.6, 22.0))).toFixed(1)); });

    // Scene 4
    [S.s4L1, S.s4L2].forEach(function (L, k) { L.band.setAttribute('width', (L.w * seg(t, 27.4 + k * 0.8, 28.4 + k * 0.8)).toFixed(1)); });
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
