// =====================================================================
// teaser-scenes.js — Zhang, Zhu & Xie, Contextual Online Pricing with (Biased) Offline Data
// (NeurIPS 2025; arXiv 2507.02762).
// Player: shared ../../../assets/teaser-engine.js.
// All scenes are schematics (labelled 模式図); the bounds shown are Theorems 1, 3 and 5 / Corollary 1.
// Colours: orange = biased offline data used naively, the shift V;
//          blue   = CO3 / GCO3 / RCO3 and their regret guarantees.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C, MI = H.MI;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '過去の価格データは市場の変化で<span class="A">今の需要とずれている</span>。そのまま信じると純粋なオンライン学習より悪くなりうる。', en: '' },
    { ja: '過去の価格方策と今の最適価格の距離 δ² を定義する。δ² が大きいほど、オンラインの探索と活用がかえって進む。', en: '' },
    { ja: 'CO3 は<span class="B">3 つの信頼集合の共通部分</span>で楽観的に価格を選び、√T より悪くならない安全さと過去のデータの利用を両立する。', en: '' },
    { ja: 'ずれの上限 V を知らない場合も、RCO3 は<span class="B">最初の T<sup>α</sup> 期の検定</span>で過去のデータを使うかを決め、劣線形の regret を保つ。', en: '' },
    { ja: 'ずれの情報なしでは √T を改善できないことと、V を知る場合のミニマックス最適なレートを示した。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 640;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }
  function m(s) { return '<tspan ' + MI + '>' + s + '</tspan>'; }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== scene 1: offline vs online parameters, regret of naive use =====
    var g1 = S.g[0];
    el('rect', { x: 70, y: 110, width: 230, height: 120, rx: 12, fill: C.panel, stroke: C.hair }, g1);
    T(g1, 185, 145, '過去のデータ', { 'font-size': 17, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 185, 177, 'N 件、パラメータ θ′', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    T(g1, 185, 205, '（市場の変化の前）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    el('rect', { x: 340, y: 110, width: 230, height: 120, rx: 12, fill: C.bsoft, stroke: C.b, 'stroke-width': 1.5 }, g1);
    T(g1, 455, 145, '今の市場', { 'font-size': 17, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(g1, 455, 177, 'パラメータ θ*', { 'font-size': 15, fill: C.ink, 'text-anchor': 'middle' });
    T(g1, 455, 205, 'T 期の価格設定', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });
    var gap = at(1.4, el('g', {}, g1));
    T(gap, 320, 262, '‖θ′ − θ*‖ ≤ V', { 'font-size': 17, 'font-weight': 700, fill: C.a, 'text-anchor': 'middle' });
    // regret curves
    var ox = 90, oy = 480, w = 470, h = 170;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: ox, y1: oy, x2: ox, y2: oy - h - 10, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox + w, oy + 24, '時間', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g1, ox + 8, oy - h, '累積 regret', { 'font-size': 14, fill: C.muted });
    var dN = '', dO = '';
    for (var i = 0; i <= 50; i++) {
      var u = i / 50;
      dN += (i ? 'L' : 'M') + (ox + u * w).toFixed(1) + ',' + (oy - u * 150).toFixed(1);
      dO += (i ? 'L' : 'M') + (ox + u * w).toFixed(1) + ',' + (oy - Math.sqrt(u) * 95).toFixed(1);
    }
    S.c1N = el('path', { d: dN, fill: 'none', stroke: C.a, 'stroke-width': 3.2, 'stroke-dasharray': 560, 'stroke-dashoffset': 560 }, g1);
    S.c1O = el('path', { d: dO, fill: 'none', stroke: C.muted, 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }, g1);
    var lab1 = at(4.6, el('g', {}, g1));
    T(lab1, ox + w - 6, oy - 160, '偏りを無視して過去を信じる', { 'font-size': 14, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    T(lab1, ox + w - 6, oy - 78, '純粋なオンライン √T', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    var p1 = at(2.4, el('g', {}, g1));
    T(p1, PX, 150, 'Corollary 1', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    T(p1, PX, 190, 'ずれの情報がなければ', { 'font-size': 15.5, fill: C.ink });
    T(p1, PX, 218, 'どの方策も最悪の場合', { 'font-size': 15.5, fill: C.ink });
    T(p1, PX, 270, 'Ω(√T)', { 'font-size': 40, 'font-weight': 700, fill: C.a });
    T(p1, PX, 320, '過去のデータがあっても', { 'font-size': 15, fill: C.muted });
    T(p1, PX, 346, '純粋なオンラインを超えない', { 'font-size': 15, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: delta^2 =====
    var g2 = S.g[1];
    var ox2 = 90, oy2 = 420, w2 = 470;
    el('line', { x1: ox2, y1: oy2, x2: ox2 + w2, y2: oy2, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    el('line', { x1: ox2, y1: oy2, x2: ox2, y2: 110, stroke: C.ink, 'stroke-width': 1.5 }, g2);
    T(g2, ox2 + w2, oy2 + 26, '特徴量（文脈）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g2, ox2 + 8, 122, '価格', { 'font-size': 14, fill: C.muted });
    S.c2Opt = el('path', { d: 'M100,330 C200,300 320,230 550,170', fill: 'none', stroke: C.b, 'stroke-width': 3 }, g2);
    S.c2Off = el('path', { d: 'M100,360 C200,350 320,320 550,290', fill: 'none', stroke: C.a, 'stroke-width': 3, 'stroke-dasharray': '8 5' }, g2);
    T(g2, 548, 160, '今の最適価格 p*', { 'font-size': 14.5, 'font-weight': 650, fill: C.b, 'text-anchor': 'end' });
    T(g2, 548, 312, '過去の価格方策 p̂', { 'font-size': 14.5, 'font-weight': 650, fill: C.a, 'text-anchor': 'end' });
    var gaps = at(10.2, el('g', {}, g2));
    [[180, 318, 349], [300, 262, 329], [420, 214, 309], [500, 190, 297]].forEach(function (q) {
      el('line', { x1: q[0], y1: q[1], x2: q[0], y2: q[2], stroke: C.ink, 'stroke-width': 1.6 }, gaps);
    });
    T(gaps, 330, 455, '縦の差の二乗の平均が δ²', { 'font-size': 15, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    var p2 = at(9.0, el('g', {}, g2));
    T(p2, PX, 150, '距離 δ²（式 3）', { 'font-size': 18, 'font-weight': 650, fill: C.ink });
    T(p2, PX, 186, 'p̂(x, y) = Â<tspan dy="-6" font-size="11">⊤</tspan><tspan dy="6">x / y</tspan>', { 'font-size': 15.5, fill: C.ink });
    T(p2, PX, 212, '（過去のデータの最小二乗）', { 'font-size': 14, fill: C.muted });
    T(p2, PX, 264, 'δ² が小さい', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(p2, PX, 290, '過去の方策をそのまま使う', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 336, 'δ² が大きい', { 'font-size': 16, 'font-weight': 650, fill: C.b });
    T(p2, PX, 362, '最適から遠い価格のデータが', { 'font-size': 14.5, fill: C.ink });
    T(p2, PX, 386, '探索を助ける', { 'font-size': 14.5, fill: C.ink });
    T(g2, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: three confidence sets =====
    var g3 = S.g[2];
    S.e1 = el('ellipse', { cx: 300, cy: 290, rx: 220, ry: 105, fill: 'none', stroke: C.muted, 'stroke-width': 2.4, 'stroke-dasharray': '8 6' }, g3);
    S.e2 = el('circle', { cx: 340, cy: 290, r: 100, fill: 'none', stroke: C.b, 'stroke-width': 2.4 }, g3);
    S.e3 = el('ellipse', { cx: 360, cy: 280, rx: 80, ry: 140, transform: 'rotate(-25 360 280)', fill: 'none', stroke: C.a, 'stroke-width': 2.4 }, g3);
    S.core = el('path', { d: 'M285,240 C320,215 380,222 400,252 C420,290 390,340 340,345 C300,345 272,295 285,240 Z', fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g3);
    el('circle', { cx: 340, cy: 292, r: 6, fill: C.ink }, g3);
    T(g3, 350, 288, 'θ*', { 'font-size': 15, 'font-weight': 700, fill: C.ink });
    var p3 = at(17.0, el('g', {}, g3));
    T(p3, PX, 140, 'CO3 の信頼集合 C<tspan dy="4" font-size="11">t</tspan>', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    T(p3, PX, 182, '① オンラインだけの楕円体', { 'font-size': 15, 'font-weight': 650, fill: C.muted });
    T(p3, PX, 206, '√T を超えない安全さ', { 'font-size': 14, fill: C.muted });
    T(p3, PX, 246, '② 過去のデータで絞る球', { 'font-size': 15, 'font-weight': 650, fill: C.b });
    T(p3, PX, 270, '半径に V を含む', { 'font-size': 14, fill: C.muted });
    T(p3, PX, 310, '③ 合わせたデータの楕円体', { 'font-size': 15, 'font-weight': 650, fill: C.a });
    T(p3, PX, 334, 'δ² が大きいとき積極的に', { 'font-size': 14, fill: C.muted });
    T(p3, PX, 384, '共通部分の中で収益が最大の', { 'font-size': 14.5, fill: C.ink });
    T(p3, PX, 408, 'パラメータと価格を選ぶ', { 'font-size': 14.5, fill: C.ink });
    T(g3, 940, 520, '模式図（形と位置は説明のための例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: RCO3 three phases =====
    var g4 = S.g[3];
    var ox4 = 100, oy4 = 420, w4 = 460;
    el('line', { x1: ox4, y1: oy4, x2: ox4 + w4, y2: oy4, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    el('line', { x1: ox4, y1: oy4, x2: ox4, y2: 120, stroke: C.ink, 'stroke-width': 1.5 }, g4);
    T(g4, ox4 + w4, oy4 + 28, '本当のずれ V²（対数）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, ox4 + 8, 132, 'regret（対数）', { 'font-size': 14, fill: C.muted });
    el('line', { x1: ox4, y1: 230, x2: ox4 + w4, y2: 230, stroke: C.muted, 'stroke-dasharray': '6 5', 'stroke-width': 1.6 }, g4);
    T(g4, ox4 + w4, 222, '純粋なオンライン √T', { 'font-size': 13.5, fill: C.muted, 'text-anchor': 'end' });
    S.c4 = el('path', { d: 'M100,360 L230,360 L380,170 L400,230 L560,230', fill: 'none', stroke: C.b, 'stroke-width': 3.4, 'stroke-dasharray': 700, 'stroke-dashoffset': 700 }, g4);
    var ph = at(27.0, el('g', {}, g4));
    T(ph, 165, 385, '① 検定期間', { 'font-size': 13.5, fill: C.b, 'text-anchor': 'middle' });
    T(ph, 300, 330, '② 価値が下がる', { 'font-size': 13.5, fill: C.b, 'text-anchor': 'middle' });
    T(ph, 480, 260, '③ オンラインに戻る', { 'font-size': 13.5, fill: C.b, 'text-anchor': 'middle' });
    T(ph, 380, 158, 'V² ≍ T<tspan dy="-6" font-size="11">−α</tspan>', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });
    var p4 = at(25.0, el('g', {}, g4));
    T(p4, PX, 150, 'RCO3（Theorem 5）', { 'font-size': 18, 'font-weight': 650, fill: C.b });
    T(p4, PX, 190, '最初の T<tspan dy="-6" font-size="11">α</tspan><tspan dy="6"> 期は 2 つの端点から</tspan>', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 216, '一様に価格を選んで推定', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 262, '近い：過去の推定で価格', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    T(p4, PX, 290, '遠い：純粋なオンライン', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    T(p4, PX, 344, 'つねに Õ(T<tspan dy="-6" font-size="11">1−α</tspan><tspan dy="6">) 以下</tspan>', { 'font-size': 15, fill: C.ink });
    T(p4, PX, 372, 'ずれが小さければ Õ(T<tspan dy="-6" font-size="11">α</tspan><tspan dy="6"> + V²T)</tspan>', { 'font-size': 15, fill: C.ink });
    T(g4, 940, 520, '模式図（論文の図 1 の区分を簡略化）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: title card =====
    var g5 = S.g[4];
    el('rect', { x: 80, y: 38, width: 385, height: 76, rx: 12, fill: C.panel }, g5);
    T(g5, 272, 66, 'ずれの情報なし（Corollary 1）', { 'font-size': 14, fill: C.ink, 'text-anchor': 'middle' });
    T(g5, 272, 98, 'Ω(√T)', { 'font-size': 20, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' });
    el('rect', { x: 495, y: 38, width: 385, height: 76, rx: 12, fill: C.bsoft }, g5);
    T(g5, 687, 66, 'V が既知（GCO3、Theorem 3・4）', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    T(g5, 687, 98, 'Õ(√T ∧ (V²T + T/λ<tspan dy="4" font-size="11">min</tspan><tspan dy="-4">))</tspan>', { 'font-size': 18, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 174, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'NEURIPS 2025 · ARXIV 2507.02762';
    el('text', { x: 480, y: 232, 'font-size': 31, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Contextual Online Pricing with (Biased) Offline Data';
    T(g5, 480, 280, '偏りのある過去の価格データを使う、特徴量つきのオンライン価格設定', { 'font-size': 17, fill: C.muted, 'text-anchor': 'middle' });
    el('text', { x: 480, y: 330, 'font-size': 17, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = 'Yixuan Zhang · Ruihao Zhu · Qiaomin Xie';
    el('text', { x: 480, y: 376, 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' }, g5).textContent = 'arxiv.org/abs/2507.02762';
    T(g5, 480, 440, '非公式の解説（著者によるものではありません）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.6)); });

    S.c1N.setAttribute('stroke-dashoffset', 560 * (1 - seg(t, 3.0, 5.0)));
    S.c1O.setAttribute('opacity', seg(t, 3.6, 4.4));

    S.c2Off.setAttribute('opacity', seg(t, 8.8, 9.6));

    S.e1.setAttribute('opacity', seg(t, 16.6, 17.2));
    S.e2.setAttribute('opacity', seg(t, 17.6, 18.2));
    S.e3.setAttribute('opacity', seg(t, 18.6, 19.2));
    S.core.setAttribute('opacity', seg(t, 19.8, 20.6));

    S.c4.setAttribute('stroke-dashoffset', 700 * (1 - seg(t, 25.4, 27.4)));
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29.5 });
})();
