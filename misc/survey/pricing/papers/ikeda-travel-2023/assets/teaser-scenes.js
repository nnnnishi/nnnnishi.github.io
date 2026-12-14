// =====================================================================
// teaser-scenes.js — 池田・朝倉・西村・高野「構造的正則化処方分析による旅行パックの価格最適化」
// (オペレーションズ・リサーチ 2023 年 9 月号, pp. 485–490).
// Player: shared ../../../assets/teaser-engine.js.
// Scenes 1–3 are schematics (labelled 模式図). Scene 4 shows the numbers reported in
// Tables 3 and 5 of the paper. Scene 5 is the title card.
// Colours: orange = shrinkage regularisation (elastic net) and prices stuck at the upper bound;
//          blue   = structural regularisation with sign constraints and the optimised prices.
// =====================================================================
(function () {
  var H = Teaser.helpers, C = H.C;
  var el = H.el, t2 = H.t2, seg = H.seg;

  var CAPTIONS = [
    { ja: '係数を 0 に縮める正則化では<span class="A">価格の効果が小さく見積もられ</span>、最適な価格が上限に張りつく。', en: '' },
    { ja: 'パック 2 種類 × 行き先 4 つの 8 つの回帰を、<span class="B">係数を互いに近づける構造的正則化</span>と符号制約で同時に推定する。', en: '' },
    { ja: '商品ごとに平均価格から ±20% の 9 つの候補を用意し、<span class="B">0-1 変数で 1 つを選ぶ混合整数線形計画</span>で価格を決める。', en: '' },
    { ja: '検証データの決定係数は 0.526 から <span class="B">0.578</span> に上がり、最適価格での売上は実績の <span class="B">113.7%</span> と推定された。', en: '' },
    { ja: '予測モデルの正則化の選び方を見直し、旅行パックの実データで処方的価格最適化を試した事例研究。', en: '' }
  ];
  var BOUNDS = [0, 8, 16, 24, 32, 40];
  var PX = 640;
  var items = [];
  function at(t0, g) { items.push({ g: g, t0: t0 }); return g; }
  function T(p, x, y, s, a) { return t2(p, x, y, s, '', a); }

  function build(svg) {
    var S = { g: [0, 1, 2, 3, 4].map(function () { return el('g', {}, svg); }) };

    // ===== scene 1: shrinkage pushes the optimal price to the upper bound =====
    var g1 = S.g[0];
    var ox = 90, oy = 430, w = 470;
    el('line', { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    el('line', { x1: ox, y1: oy, x2: ox, y2: 100, stroke: C.ink, 'stroke-width': 1.5 }, g1);
    T(g1, ox + w, oy + 30, '価格', { 'font-size': 15, fill: C.muted, 'text-anchor': 'end' });
    T(g1, ox + 8, 112, '予測した売上', { 'font-size': 15, fill: C.muted });
    el('line', { x1: 500, y1: 120, x2: 500, y2: oy, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, g1);
    T(g1, 500, oy + 30, '上限', { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
    // true-ish curve (blue, faint) and shrunk curve (orange)
    var dTrue = 'M110,390 C200,250 290,190 340,188 C390,186 450,230 500,290';
    var dShr = 'M110,370 C230,320 380,250 500,175';
    S.c1True = el('path', { d: dTrue, fill: 'none', stroke: C.b, 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }, g1);
    S.c1Shr = el('path', { d: dShr, fill: 'none', stroke: C.a, 'stroke-width': 3.5, 'stroke-dasharray': 520, 'stroke-dashoffset': 520 }, g1);
    var g1Dot = at(3.6, el('g', {}, g1));
    el('circle', { cx: 500, cy: 175, r: 8, fill: C.a }, g1Dot);
    T(g1Dot, 488, 160, '最適解 ＝ 上限', { 'font-size': 16, 'font-weight': 700, fill: C.a, 'text-anchor': 'end' });
    var g1Lab = at(2.0, el('g', {}, g1));
    T(g1Lab, 300, 170, '価格の効果が残る場合', { 'font-size': 14, fill: C.b, 'text-anchor': 'middle' });
    var p1 = at(1.0, el('g', {}, g1));
    T(p1, PX, 150, 'L1・エラスティックネット', { 'font-size': 18, 'font-weight': 650, fill: C.a });
    T(p1, PX, 190, '係数を 0 に向けて縮める', { 'font-size': 15.5, fill: C.ink });
    T(p1, PX, 222, '価格の係数も小さくなる', { 'font-size': 15.5, fill: C.ink });
    T(p1, PX, 276, '価格を上げても予約が', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    T(p1, PX, 304, 'ほとんど減らないと予測', { 'font-size': 15.5, fill: C.a, 'font-weight': 650 });
    T(p1, PX, 352, '「常に価格の上限値が', { 'font-size': 14.5, fill: C.muted });
    T(p1, PX, 378, '　最適解となり」（1 節）', { 'font-size': 14.5, fill: C.muted });
    T(g1, 940, 520, '模式図', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 2: structural regularisation across 8 models =====
    var g2 = S.g[1];
    var dests = ['福岡', '大阪', '那覇', '札幌'];
    var cx0 = 150, dx = 120, ya = 190, yb = 330;
    T(g2, 60, ya + 6, 'パック A', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    T(g2, 60, yb + 6, 'パック B', { 'font-size': 15, 'font-weight': 650, fill: C.ink });
    S.nodes = [];
    dests.forEach(function (d, i) {
      var x = cx0 + 20 + i * dx;
      T(g2, x + 30, 130, d, { 'font-size': 15, fill: C.muted, 'text-anchor': 'middle' });
      [ya, yb].forEach(function (y, r) {
        var g = at(9.0 + 0.25 * (i + 4 * r), el('g', {}, g2));
        el('rect', { x: x, y: y - 24, width: 60, height: 40, rx: 8, fill: C.bsoft, stroke: C.b, 'stroke-width': 2 }, g);
        T(g, x + 30, y + 2, 'β ≤ 0', { 'font-size': 14, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
      });
    });
    var links = at(11.5, el('g', {}, g2));
    for (var i = 0; i < 4; i++) {
      var x = cx0 + 20 + i * dx;
      el('line', { x1: x + 30, y1: ya + 16, x2: x + 30, y2: yb - 24, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, links);
      if (i < 3) {
        el('line', { x1: x + 60, y1: ya - 4, x2: x + dx, y2: ya - 4, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, links);
        el('line', { x1: x + 60, y1: yb - 4, x2: x + dx, y2: yb - 4, stroke: C.b, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, links);
      }
    }
    T(links, 330, 420, '点線：対応する係数を近づける罰則（重み λ）', { 'font-size': 14.5, fill: C.b, 'text-anchor': 'middle' });
    var p2 = at(9.5, el('g', {}, g2));
    T(p2, PX, 150, '構造的正則化', { 'font-size': 19, 'font-weight': 650, fill: C.b });
    T(p2, PX, 192, '係数を 0 ではなく', { 'font-size': 15.5, fill: C.ink });
    T(p2, PX, 220, '互いに近づける', { 'font-size': 15.5, fill: C.ink });
    T(p2, PX, 272, '符号制約', { 'font-size': 17, 'font-weight': 650, fill: C.b });
    T(p2, PX, 304, '自分の価格の係数 ≤ 0', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 332, '競合の価格の係数 ≥ 0', { 'font-size': 15, fill: C.ink });
    T(p2, PX, 384, '推定は凸二次計画問題', { 'font-size': 15, fill: C.muted });
    T(g2, 940, 520, '模式図（結び方は説明のための例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 3: candidate prices and the MILP =====
    var g3 = S.g[2];
    var cands = [-20, -15, -10, -5, 0, 5, 10, 15, 20];
    var bx = 80, by = 150, bw = 52;
    T(g3, bx, 120, '候補価格（期間の平均価格からの変化）', { 'font-size': 15.5, 'font-weight': 650, fill: C.ink });
    S.cells = [];
    cands.forEach(function (c, i) {
      var r = el('rect', { x: bx + i * (bw + 4), y: by, width: bw, height: 46, rx: 6, fill: '#FFFFFF', stroke: C.hair, 'stroke-width': 1.5 }, g3);
      T(g3, bx + i * (bw + 4) + bw / 2, by + 29, (c > 0 ? '+' : '') + c + '%', { 'font-size': 13.5, fill: C.ink, 'text-anchor': 'middle' });
      S.cells.push(r);
    });
    var rows = at(18.6, el('g', {}, g3));
    T(rows, bx, 250, '商品ごとに 0-1 変数で 1 つを選ぶ', { 'font-size': 15, fill: C.b, 'font-weight': 650 });
    var picks = [6, 8, 3, 4];
    picks.forEach(function (k, j) {
      var y = 270 + j * 34;
      T(rows, bx, y + 20, '商品 ' + (j + 1), { 'font-size': 13.5, fill: C.muted });
      for (var i = 0; i < 9; i++) {
        el('rect', { x: bx + 70 + i * 40, y: y + 6, width: 30, height: 20, rx: 4, fill: i === k ? C.b : C.panel, stroke: i === k ? C.b : C.hair }, rows);
      }
    });
    var p3 = at(17.5, el('g', {}, g3));
    T(p3, PX, 150, '混合整数線形計画', { 'font-size': 19, 'font-weight': 650, fill: C.b });
    T(p3, PX, 192, '目的：売上の最大化', { 'font-size': 15.5, fill: C.ink });
    T(p3, PX, 220, '（費用は 0 とする）', { 'font-size': 14, fill: C.muted });
    T(p3, PX, 268, '制約', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    T(p3, PX, 298, '予約数の合計 ≥ 実績', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 322, '（行き先・パックごと）', { 'font-size': 14, fill: C.muted });
    T(p3, PX, 356, '価格の変化率の合計 ≤ 900%', { 'font-size': 15, fill: C.ink });
    T(p3, PX, 404, 'Gurobi で解く', { 'font-size': 15, fill: C.muted });
    T(g3, 940, 520, '模式図（選んだ候補は説明のための例）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 4: reported numbers =====
    var g4 = S.g[3];
    T(g4, 80, 112, '検証データの決定係数（表 3）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var r0 = 120, rw = 380; // R^2 axis 0..0.7
    function rx(v) { return r0 + v / 0.7 * rw; }
    var bars = [['エラスティックネット', 0.526, C.a], ['構造的正則化 λ=10', 0.578, C.b]];
    S.r2 = [];
    bars.forEach(function (b, i) {
      var y = 140 + i * 56;
      var r = el('rect', { x: r0, y: y, width: 0, height: 34, rx: 5, fill: b[2] }, g4);
      var lab = T(g4, r0 + 10, y + 23, b[0], { 'font-size': 14, 'font-weight': 650, fill: '#FFFFFF' });
      var val = T(g4, rx(b[1]) + 10, y + 23, b[1].toFixed(3), { 'font-size': 16, 'font-weight': 700, fill: b[2] });
      S.r2.push({ r: r, w: rx(b[1]) - r0, lab: lab, val: val });
    });
    T(g4, 80, 300, '売上の実績比（表 5、実績以外は予測モデルによる推定）', { 'font-size': 16, 'font-weight': 650, fill: C.ink });
    var sales = [['実績', 100.0, C.gray], ['実績の価格', 99.7, C.gray], ['平均価格', 103.8, C.gray], ['最適価格', 113.7, C.b]];
    S.sb = [];
    sales.forEach(function (s, i) {
      var y = 320 + i * 44;
      T(g4, 190, y + 21, s[0], { 'font-size': 14, fill: C.ink, 'text-anchor': 'end' });
      var r = el('rect', { x: 200, y: y + 2, width: 0, height: 28, rx: 5, fill: s[2] }, g4);
      var val = T(g4, 200 + s[1] * 2.6 + 10, y + 22, s[1].toFixed(1) + '%', { 'font-size': 15, 'font-weight': 700, fill: s[2] === C.b ? C.b : C.ink });
      S.sb.push({ r: r, w: s[1] * 2.6, val: val });
    });
    var p4 = at(26.5, el('g', {}, g4));
    T(p4, 940, 150, '+13.7%', { 'font-size': 44, 'font-weight': 700, fill: C.b, 'text-anchor': 'end' });
    T(p4, 940, 184, '最適価格での売上（推定）', { 'font-size': 15, fill: C.ink, 'text-anchor': 'end' });
    T(p4, 940, 236, '福岡の商品は多くが +20%', { 'font-size': 14.5, fill: C.muted, 'text-anchor': 'end' });
    T(p4, 940, 262, '（表 6）', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });
    T(g4, 940, 520, '出典：論文の表 3・表 5 の値', { 'font-size': 14, fill: C.muted, 'text-anchor': 'end' });

    // ===== scene 5: title card =====
    var g5 = S.g[4];
    el('text', { x: 480, y: 120, 'font-size': 15, 'font-weight': 600, fill: C.b, 'text-anchor': 'middle', 'letter-spacing': 2.5 }, g5).textContent = 'オペレーションズ・リサーチ 2023 年 9 月号 · 事例研究';
    el('text', { x: 480, y: 192, 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = '構造的正則化処方分析による';
    el('text', { x: 480, y: 238, 'font-size': 32, 'font-weight': 650, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = '旅行パックの価格最適化';
    el('text', { x: 480, y: 300, 'font-size': 18, fill: C.ink, 'text-anchor': 'middle' }, g5).textContent = '池田 春之介 · 朝倉 希美 · 西村 直樹 · 高野 祐一';
    el('rect', { x: 210, y: 330, width: 540, height: 62, rx: 12, fill: C.bsoft }, g5);
    T(g5, 480, 368, '決定係数 0.578 ／ 売上 113.7%（推定）', { 'font-size': 19, 'font-weight': 650, fill: C.b, 'text-anchor': 'middle' });
    T(g5, 480, 440, '著者の一人による解説', { 'font-size': 14, fill: C.muted, 'text-anchor': 'middle' });

    return S;
  }

  function render(S, t) {
    S.g.forEach(function (g, i) {
      var a = BOUNDS[i], b = BOUNDS[i + 1];
      g.setAttribute('opacity', seg(t, a, a + 0.6) * (1 - seg(t, b - 0.6, b)));
    });
    items.forEach(function (it) { it.g.setAttribute('opacity', seg(t, it.t0, it.t0 + 0.6)); });

    // scene 1
    S.c1True.setAttribute('opacity', 0.25 + 0.75 * seg(t, 1.5, 2.3));
    S.c1Shr.setAttribute('stroke-dashoffset', 520 * (1 - seg(t, 2.2, 3.8)));

    // scene 3: highlight the candidate grid one by one
    var k = Math.floor(9 * seg(t, 16.8, 18.4));
    S.cells.forEach(function (c, i) {
      var on = t >= 16.8 && t < 24 && i < k;
      c.setAttribute('fill', on ? C.bsoft : '#FFFFFF');
      c.setAttribute('stroke', on ? C.b : C.hair);
    });

    // scene 4 bars
    S.r2.forEach(function (b, i) {
      var kk = seg(t, 24.6 + 0.5 * i, 25.6 + 0.5 * i);
      b.r.setAttribute('width', (b.w * kk).toFixed(1));
      b.lab.setAttribute('opacity', seg(t, 25.2 + 0.5 * i, 25.6 + 0.5 * i));
      b.val.setAttribute('opacity', seg(t, 25.4 + 0.5 * i, 25.9 + 0.5 * i));
    });
    S.sb.forEach(function (b, i) {
      var kk = seg(t, 25.6 + 0.35 * i, 26.6 + 0.35 * i);
      b.r.setAttribute('width', (b.w * kk).toFixed(1));
      b.val.setAttribute('opacity', seg(t, 26.3 + 0.35 * i, 26.8 + 0.35 * i));
    });
  }

  Teaser.start({ root: document.getElementById('teaser'), bounds: BOUNDS, captions: CAPTIONS, build: build, render: render, still: 29.5 });
})();
